package com.gst.portal.repositories;

import com.gst.portal.models.StateDistrictData;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StateDistrictDataRepository extends MongoRepository<StateDistrictData, String> {
    Optional<StateDistrictData> findByCode(String code);
    Optional<StateDistrictData> findByNameIgnoreCase(String name);
    List<StateDistrictData> findAllByOrderByNameAsc();
    List<StateDistrictData> findAllByOrderByCodeAsc();
}

