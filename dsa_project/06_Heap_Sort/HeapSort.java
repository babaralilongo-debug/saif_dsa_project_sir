import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

public class HeapSort {
    private static final String TARGET_COLUMN = "Population Density (people/km\u00b2)";

    public static void heapSort(int[] values, String[] rows, int n) {
        // Build max heap
        for (int i = n / 2 - 1; i >= 0; i--) {
            heapify(values, rows, n, i);
        }

        // Extract elements from heap one by one
        for (int i = n - 1; i > 0; i--) {
            int tempVal = values[0];
            values[0] = values[i];
            values[i] = tempVal;

            String tempRow = rows[0];
            rows[0] = rows[i];
            rows[i] = tempRow;

            heapify(values, rows, i, 0);
        }
    }

    private static void heapify(int[] values, String[] rows, int heapSize, int rootIndex) {
        int i = rootIndex;
        while (true) {
            int largest = i;
            int left = 2 * i + 1;
            int right = 2 * i + 2;

            if (left < heapSize && values[left] > values[largest]) {
                largest = left;
            }
            if (right < heapSize && values[right] > values[largest]) {
                largest = right;
            }
            if (largest == i) {
                break;
            }

            int tempVal = values[i];
            values[i] = values[largest];
            values[largest] = tempVal;

            String tempRow = rows[i];
            rows[i] = rows[largest];
            rows[largest] = tempRow;

            i = largest;
        }
    }

    private static int findColumnIndex(String header, String columnName) {
        String[] cols = header.split(",");
        for (int i = 0; i < cols.length; i++) {
            if (cols[i].trim().equalsIgnoreCase(columnName)) {
                return i;
            }
        }
        throw new IllegalArgumentException("Column not found: " + columnName);
    }

    public static void main(String[] args) {
        String inputPath = args.length > 0 ? args[0] : "../dataset/Location_Intelligence_Cybersecurity_2025.csv";
        String outputPath = args.length > 1 ? args[1] : "sorted_location_heap.csv";

        long programStart = System.nanoTime();
        String header;
        List<Integer> valueList = new ArrayList<>(70000);
        List<String> rowList = new ArrayList<>(70000);

        long readStart = System.nanoTime();
        try (BufferedReader br = Files.newBufferedReader(Paths.get(inputPath), StandardCharsets.UTF_8)) {
            header = br.readLine();
            if (header == null) {
                throw new IOException("Empty CSV file: " + inputPath);
            }
            int colIdx = findColumnIndex(header, TARGET_COLUMN);

            String line;
            while ((line = br.readLine()) != null) {
                if (line.isEmpty()) continue;
                String[] parts = line.split(",");
                int val = Integer.parseInt(parts[colIdx].trim());
                valueList.add(val);
                rowList.add(line);
            }
        } catch (IOException e) {
            System.err.println("Error reading dataset: " + e.getMessage());
            return;
        }
        long readEnd = System.nanoTime();

        int n = valueList.size();
        int[] values = new int[n];
        String[] rows = new String[n];
        for (int i = 0; i < n; i++) {
            values[i] = valueList.get(i);
            rows[i] = rowList.get(i);
        }

        long sortStart = System.nanoTime();
        heapSort(values, rows, n);
        long sortEnd = System.nanoTime();

        long writeStart = System.nanoTime();
        try (BufferedWriter bw = Files.newBufferedWriter(Paths.get(outputPath), StandardCharsets.UTF_8)) {
            bw.write(header);
            bw.newLine();
            for (int i = 0; i < n; i++) {
                bw.write(rows[i]);
                bw.newLine();
            }
        } catch (IOException e) {
            System.err.println("Error writing output: " + e.getMessage());
            return;
        }
        long writeEnd = System.nanoTime();
        long programEnd = System.nanoTime();

        double readMs = (readEnd - readStart) / 1_000_000.0;
        double sortMs = (sortEnd - sortStart) / 1_000_000.0;
        double writeMs = (writeEnd - writeStart) / 1_000_000.0;
        double totalMs = (programEnd - programStart) / 1_000_000.0;

        System.out.println("=== Heap Sort Results ===");
        System.out.println("Input File     : " + inputPath);
        System.out.println("Output File    : " + outputPath);
        System.out.println("Sort Column    : " + TARGET_COLUMN);
        System.out.println("Records Sorted : " + n);
        System.out.println("Min Density    : " + values[0]);
        System.out.println("Max Density    : " + values[n - 1]);
        System.out.printf("Read Time      : %.3f ms%n", readMs);
        System.out.printf("Sort Time      : %.3f ms (%.3f s)%n", sortMs, sortMs / 1000.0);
        System.out.printf("Write Time     : %.3f ms%n", writeMs);
        System.out.printf("Total Time     : %.3f ms (%.3f s)%n", totalMs, totalMs / 1000.0);
    }
}
