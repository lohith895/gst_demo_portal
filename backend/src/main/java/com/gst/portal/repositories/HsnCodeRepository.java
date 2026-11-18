package com.gst.portal.repositories;

import com.gst.portal.models.HsnCode;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface HsnCodeRepository extends MongoRepository<HsnCode, String> {
    List<HsnCode> findByCodeStartingWith(String prefix);
    List<HsnCode> findByDescriptionContainingIgnoreCase(String keyword);
}
