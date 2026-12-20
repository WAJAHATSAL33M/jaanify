package com.jaanify.app;

import android.Manifest;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "LaunchPermissions",
    permissions = {
        @Permission(alias = "camera", strings = { Manifest.permission.CAMERA }),
        @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO }),
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class LaunchPermissionsPlugin extends Plugin {
    @PluginMethod
    public void requestAll(PluginCall call) {
        requestAllPermissions(call, "permissionsResult");
    }

    @PluginMethod
    public void checkAll(PluginCall call) {
        resolvePermissionStates(call);
    }

    @PermissionCallback
    private void permissionsResult(PluginCall call) {
        resolvePermissionStates(call);
    }

    private void resolvePermissionStates(PluginCall call) {
        JSObject result = new JSObject();
        result.put("camera", getPermissionState("camera").toString());
        result.put("microphone", getPermissionState("microphone").toString());
        result.put("notifications", getPermissionState("notifications").toString());
        call.resolve(result);
    }
}
