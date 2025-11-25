package be.vinci.ipl.cae.demo.repositories;

import be.vinci.ipl.cae.demo.models.entities.Photo;
import java.util.List;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

/**
 * The interface Photo repository.
 */
@Repository
public interface PhotoRepository extends CrudRepository<Photo, Long> {

  /**
   * Find all gallery images.
   *
   * @param gallery the gallery
   * @return the list
   */
  List<Photo> findPhotosByGalleryOrderByDescriptionAsc(boolean gallery);
}
