package com.gst.portal.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "demo_bank_users")
public class DemoBankUser {

    @Id
    private String id;

    @Indexed(unique = true)
    private String username;

    private String passwordHash;
    private String displayName;
    private String email;
    private boolean active;
    private List<String> roles;
    private LocalDateTime lastLogin;
}
