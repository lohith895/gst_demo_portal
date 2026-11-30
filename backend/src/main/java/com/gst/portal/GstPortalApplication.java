package com.gst.portal;

import org.jspecify.annotations.NonNull;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GstPortalApplication {

    public static void main(String @NonNull ... args) {
        SpringApplication.run(GstPortalApplication.class, args);
    }
}
