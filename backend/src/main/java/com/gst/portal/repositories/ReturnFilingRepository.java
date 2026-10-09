package com.gst.portal.repositories;

import com.gst.portal.models.ReturnFiling;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReturnFilingRepository extends MongoRepository<ReturnFiling, String> {
    Optional<ReturnFiling> findByArn(String arn);
    List<ReturnFiling> findByGstinIgnoreCaseOrderByFiledDateDesc(String gstin);
    List<ReturnFiling> findByGstinIgnoreCaseAndReturnPeriod(String gstin, String returnPeriod);
}
