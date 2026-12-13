package uk.jamesinthe.kidgames

import android.app.Activity
import android.app.ActivityManager
import android.content.ContentValues
import android.content.Intent
import android.provider.MediaStore
import android.util.Base64
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.util.concurrent.Executors

/**
 * Keeps a video a game has recorded of the singer. A web view cannot save a
 * file or offer the share sheet, so the page sends the video up in pieces
 * (res/raw/bridge.js), it is put together here, filed under Movies/Carol
 * Karaoke where the Photos app finds it, and offered to share if the app is
 * not pinned (a pinned app cannot open another one).
 */
class Clips(private val activity: Activity, private val tell: (JSONObject) -> Unit) {

    private val worker = Executors.newSingleThreadExecutor()
    private var key = ""
    private var out: FileOutputStream? = null
    private var temp: File? = null

    fun part(id: String, name: String, mime: String, n: Int, parts: Int, data: String) {
        worker.execute {
            try {
                if (n == 0 || key != id) {
                    out?.close()
                    temp?.delete()
                    key = id
                    temp = File(activity.cacheDir, "clip.tmp").also { out = FileOutputStream(it) }
                }
                out?.write(Base64.decode(data, Base64.DEFAULT))
                if (n < parts - 1) {
                    tell(JSONObject().put("t", "savedpart").put("id", id).put("n", n))
                    return@execute
                }
                out?.close()
                out = null
                val shared = file(name, mime)
                tell(JSONObject().put("t", "saved").put("id", id).put("ok", true).put("shared", shared))
            } catch (e: Exception) {
                tell(JSONObject().put("t", "saved").put("id", id).put("ok", false))
            }
        }
    }

    private fun file(name: String, mime: String): Boolean {
        val values = ContentValues().apply {
            put(MediaStore.Video.Media.DISPLAY_NAME, name)
            put(MediaStore.Video.Media.MIME_TYPE, mime)
            put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/Carol Karaoke")
            put(MediaStore.Video.Media.IS_PENDING, 1)
        }
        val resolver = activity.contentResolver
        val uri = resolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values) ?: throw IllegalStateException("no file")
        resolver.openOutputStream(uri)!!.use { sink -> temp!!.inputStream().use { it.copyTo(sink) } }
        values.clear()
        values.put(MediaStore.Video.Media.IS_PENDING, 0)
        resolver.update(uri, values, null, null)
        temp?.delete()

        val pinned = activity.getSystemService(ActivityManager::class.java).lockTaskModeState != ActivityManager.LOCK_TASK_MODE_NONE
        if (pinned) return false
        val send = Intent(Intent.ACTION_SEND).apply {
            type = mime
            putExtra(Intent.EXTRA_STREAM, uri)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        activity.runOnUiThread { activity.startActivity(Intent.createChooser(send, null)) }
        return true
    }

    fun shutdown() {
        worker.shutdown()
        out?.close()
    }
}
