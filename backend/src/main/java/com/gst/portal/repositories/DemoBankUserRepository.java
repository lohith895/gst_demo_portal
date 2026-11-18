package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankUser;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface DemoBankUserRepository extends MongoRepository<DemoBankUser, String> {
    Optional<DemoBankUser> findByUsername(String username);
}
