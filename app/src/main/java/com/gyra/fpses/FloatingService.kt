
package com.gyra.fpses

import android.app.Service
import android.content.Intent
import android.graphics.PixelFormat
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.TextView

class FloatingService : Service() {

    private lateinit var windowManager: WindowManager
    private lateinit var fpsView: TextView

    override fun onCreate() {
        super.onCreate()

        windowManager = getSystemService(WINDOW_SERVICE) as WindowManager

        fpsView = TextView(this).apply {
            text = "FPS: --"
            textSize = 16f
            setTextColor(Color.rgb(101, 230, 163))
            setPadding(20, 12, 20, 12)

            background = GradientDrawable().apply {
                setColor(Color.argb(220, 16, 20, 29))
                cornerRadius = 18f
                setStroke(2, Color.rgb(101, 230, 163))
            }
        }

        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            if (android.os.Build.VERSION.SDK_INT >= 26)
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            else
                WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = 30
            y = 150
        }

        fpsView.setOnTouchListener(object : View.OnTouchListener {
            private var initialX = 0
            private var initialY = 0
            private var initialTouchX = 0f
            private var initialTouchY = 0f

            override fun onTouch(
                view: View,
                event: MotionEvent
            ): Boolean {
                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        initialX = params.x
                        initialY = params.y
                        initialTouchX = event.rawX
                        initialTouchY = event.rawY
                        return true
                    }

                    MotionEvent.ACTION_MOVE -> {
                        params.x = initialX +
                            (event.rawX - initialTouchX).toInt()
                        params.y = initialY +
                            (event.rawY - initialTouchY).toInt()

                        windowManager.updateViewLayout(fpsView, params)
                        return true
                    }
                }
                return true
            }
        })

        windowManager.addView(fpsView, params)
    }

    override fun onDestroy() {
        super.onDestroy()

        if (::fpsView.isInitialized && fpsView.isAttachedToWindow) {
            windowManager.removeView(fpsView)
        }
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }
}
