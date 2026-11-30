package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankBeneficiary;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DemoBankBeneficiaryRepository extends MongoRepository<DemoBankBeneficiary, String> {
    List<DemoBankBeneficiary> findByStatusOrderByDisplayOrderAsc(String status);
}
