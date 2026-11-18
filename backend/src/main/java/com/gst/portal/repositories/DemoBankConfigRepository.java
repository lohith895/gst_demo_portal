package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface DemoBankConfigRepository extends MongoRepository<DemoBankConfig, String> {
    Optional<DemoBankConfig> findByBankCode(String bankCode);
}
