package com.gst.portal.repositories;

import com.gst.portal.models.DemoBankBeneficiary;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DemoBankBeneficiaryRepository extends MongoRepository<DemoBankBeneficiary, String> {
    List<DemoBankBeneficiary> findByStatusOrderByDisplayOrderAsc(String status);
}
