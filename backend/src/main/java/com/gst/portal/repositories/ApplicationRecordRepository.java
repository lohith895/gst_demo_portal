package com.gst.portal.repositories;

import com.gst.portal.models.ApplicationRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRecordRepository extends MongoRepository<ApplicationRecord, String> {

    Optional<ApplicationRecord> findByArn(String arn);

    Optional<ApplicationRecord> findByArnIgnoreCase(String arn);

    Optional<ApplicationRecord> findBySrn(String srn);

    Optional<ApplicationRecord> findBySrnIgnoreCase(String srn);

    List<ApplicationRecord> findByGstinIgnoreCaseOrderBySubmissionDateDesc(String gstin);

    List<ApplicationRecord> findBySubmissionDateBetweenOrderBySubmissionDateDesc(LocalDate from, LocalDate to);

    List<ApplicationRecord> findByStatusContainingIgnoreCase(String statusPart);

    List<ApplicationRecord> findByStatusIgnoreCase(String status);

    List<ApplicationRecord> findAllByOrderBySubmissionDateDesc();
}
