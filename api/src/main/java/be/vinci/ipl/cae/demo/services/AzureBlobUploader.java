package be.vinci.ipl.cae.demo.services;

import com.azure.storage.blob.BlobClientBuilder;
import com.azure.storage.blob.models.BlobHttpHeaders;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;


/**
 * Azure blob uploader.
 */
@Service
public class AzureBlobUploader {

  @Value("${azure.blob.service-endpoint}")
  private String blobServiceEndpoint;

  @Value("${azure.blob.sas-token}")
  private String sasToken;

  @Value("${azure.blob.container-name}")
  private String containerName;

  /**
   * Upload image to blob.
   *
   * @param image the image
   * @return the image path
   */
  public String uploadImageToBlob(MultipartFile image) {
    try {
      String imageUuid = UUID.randomUUID().toString();
      Map<String, String> metadata = new HashMap<>();
      metadata.put("originalFileName", image.getOriginalFilename());

      BlobClientBuilder blobClientBuilder = new BlobClientBuilder()
          .endpoint(blobServiceEndpoint)
          .sasToken(sasToken)
          .containerName(containerName)
          .blobName(imageUuid);

      blobClientBuilder.buildClient().upload(image.getInputStream(), image.getSize(), true);
      blobClientBuilder.buildClient().setMetadata(metadata);
      blobClientBuilder.buildClient().setHttpHeaders(
          new BlobHttpHeaders().setContentType(image.getContentType()));

      return blobClientBuilder.buildClient().getBlobUrl();
    } catch (IOException e) {
      throw new RuntimeException("Erreur lors de l'upload sur Azure", e);
    }
  }
}
