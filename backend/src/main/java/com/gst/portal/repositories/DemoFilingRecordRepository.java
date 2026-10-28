package com.gst.portal.repositories;

import com.gst.portal.models.DemoFilingRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DemoFilingRecordRepository extends MongoRepository<DemoFilingRecord, String> {
    Optional<DemoFilingRecord> findByCpin(String cpin);
    List<DemoFilingRecord> findByGstinOrderByFilingTimestampDesc(String gstin);
}
