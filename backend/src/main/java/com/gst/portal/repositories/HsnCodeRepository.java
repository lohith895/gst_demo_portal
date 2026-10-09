package com.gst.portal.repositories;

import com.gst.portal.models.HsnCode;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HsnCodeRepository extends MongoRepository<HsnCode, String> {
    List<HsnCode> findByCodeStartingWith(String prefix);
    List<HsnCode> findByDescriptionContainingIgnoreCase(String keyword);
}
