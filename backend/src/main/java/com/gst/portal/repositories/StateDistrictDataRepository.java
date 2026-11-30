package com.gst.portal.repositories;

import com.gst.portal.models.StateDistrictData;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface StateDistrictDataRepository extends MongoRepository<StateDistrictData, String> {
    Optional<StateDistrictData> findByCode(String code);
    Optional<StateDistrictData> findByNameIgnoreCase(String name);
    List<StateDistrictData> findAllByOrderByNameAsc();
    List<StateDistrictData> findAllByOrderByCodeAsc();
}

