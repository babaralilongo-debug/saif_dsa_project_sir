import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

public class MergeSort {
    private static final String TARGET_COLUMN = "Population Density (people/km\u00b2)";

    public static void mergeSort(int[] values, String[] rows, int[] tempValues, String[] tempRows, int left, int right) {
        if (left >= right) {
            return;
        }
        int mid = left + (right - left) / 2;
        mergeSort(values, rows, tempValues, tempRows, left, mid);
        mergeSort(values, rows, tempValues, tempRows, mid + 1, right);
        merge(values, rows, tempValues, tempRows, left, mid, right);
    }

    private static void merge(int[] values, String[] rows, int[] tempValues, String[] tempRows, int left, int mid, int right) {
        for (int i = left; i <= right; i++) {
            tempValues[i] = values[i];
            tempRows[i] = rows[i];
        }

        int i = left;
        int j = mid + 1;
        int k = left;

        while (i <= mid && j <= right) {
            if (tempValues[i] <= tempValues[j]) {
                values[k] = tempValues[i];
                rows[k] = tempRows[i];
                i++;
            } else {
                values[k] = tempValues[j];
                rows[k] = tempRows[j];
                j++;
            }
            k++;
        }

        while (i <= mid) {
            values[k] = tempValues[i];
            rows[k] = tempRows[i];
            i++;
            k++;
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
        String outputPath = args.length > 1 ? args[1] : "sorted_location_merge.csv";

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

        int[] tempValues = new int[n];
        String[] tempRows = new String[n];

        long sortStart = System.nanoTime();
        mergeSort(values, rows, tempValues, tempRows, 0, n - 1);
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

        System.out.println("=== Merge Sort Results ===");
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
