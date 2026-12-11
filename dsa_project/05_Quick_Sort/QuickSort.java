import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

public class QuickSort {
    private static final String TARGET_COLUMN = "Population Density (people/km\u00b2)";

    public static void quickSort(int[] values, String[] rows, int low, int high) {
        while (low < high) {
            int p = hoarePartition(values, rows, low, high);
            if (p - low < high - p) {
                quickSort(values, rows, low, p);
                low = p + 1;
            } else {
                quickSort(values, rows, p + 1, high);
                high = p;
            }
        }
    }

    private static int hoarePartition(int[] values, String[] rows, int low, int high) {
        int mid = low + (high - low) / 2;
        int pivot = medianOfThree(values[low], values[mid], values[high]);
        int i = low - 1;
        int j = high + 1;

        while (true) {
            do {
                i++;
            } while (values[i] < pivot);

            do {
                j--;
            } while (values[j] > pivot);

            if (i >= j) {
                return j;
            }

            int tempVal = values[i];
            values[i] = values[j];
            values[j] = tempVal;

            String tempRow = rows[i];
            rows[i] = rows[j];
            rows[j] = tempRow;
        }
    }

    private static int medianOfThree(int a, int b, int c) {
        if ((a <= b && b <= c) || (c <= b && b <= a)) return b;
        if ((b <= a && a <= c) || (c <= a && a <= b)) return a;
        return c;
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
        String outputPath = args.length > 1 ? args[1] : "sorted_location_quick.csv";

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
        quickSort(values, rows, 0, n - 1);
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

        System.out.println("=== Quick Sort Results ===");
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
