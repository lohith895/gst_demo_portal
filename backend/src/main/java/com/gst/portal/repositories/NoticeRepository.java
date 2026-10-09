package com.gst.portal.repositories;

import com.gst.portal.models.Notice;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoticeRepository extends MongoRepository<Notice, String> {
    Optional<Notice> findByDin(String din);
    Optional<Notice> findByReferenceNo(String referenceNo);
    Optional<Notice> findByReferenceNoIgnoreCase(String referenceNo);
    Optional<Notice> findByArn(String arn);
    Optional<Notice> findByArnIgnoreCase(String arn);
    List<Notice> findByGstinIgnoreCaseOrderByIssueDateDesc(String gstin);
}
