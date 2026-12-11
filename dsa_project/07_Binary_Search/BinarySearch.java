import java.io.BufferedReader;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

public class BinarySearch {
    private static final String TARGET_COLUMN = "Population Density (people/km\u00b2)";

    public static int binarySearch(int[] values, int n, int target) {
        int low = 0;
        int high = n - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (values[mid] == target) {
                return mid;
            } else if (values[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return -1;
    }

    public static int findFirstOccurrence(int[] values, int n, int target) {
        int low = 0, high = n - 1, ans = -1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (values[mid] == target) {
                ans = mid;
                high = mid - 1;
            } else if (values[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
    }

    public static int findLastOccurrence(int[] values, int n, int target) {
        int low = 0, high = n - 1, ans = -1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (values[mid] == target) {
                ans = mid;
                low = mid + 1;
            } else if (values[mid] < target) {
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }
        return ans;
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
        String sortedInputPath = args.length > 0 ? args[0] : "../04_Merge_Sort/sorted_location_merge.csv";
        int[] targets = args.length > 1
                ? new int[]{Integer.parseInt(args[1])}
                : new int[]{50, 2500, 5017, 9999, 12500};

        long totalStart = System.nanoTime();

        List<Integer> valueList = new ArrayList<>(70000);
        List<String> rowList = new ArrayList<>(70000);

        long readStart = System.nanoTime();
        try (BufferedReader br = Files.newBufferedReader(Paths.get(sortedInputPath), StandardCharsets.UTF_8)) {
            String header = br.readLine();
            if (header == null) {
                throw new IOException("Empty CSV file: " + sortedInputPath);
            }
            int colIdx = findColumnIndex(header, TARGET_COLUMN);
            String line;
            while ((line = br.readLine()) != null) {
                if (line.isEmpty()) continue;
                String[] parts = line.split(",");
                valueList.add(Integer.parseInt(parts[colIdx].trim()));
                rowList.add(line);
            }
        } catch (IOException e) {
            System.err.println("Error reading sorted dataset: " + e.getMessage());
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

        int m = targets.length;
        int[] foundIndices = new int[m];
        int[] firstIndices = new int[m];
        int[] lastIndices = new int[m];
        int[] counts = new int[m];
        double[] queryUs = new double[m];

        long searchAllStart = System.nanoTime();
        for (int i = 0; i < m; i++) {
            int target = targets[i];
            long qStart = System.nanoTime();
            int idx = binarySearch(values, n, target);
            int first = (idx != -1) ? findFirstOccurrence(values, n, target) : -1;
            int last = (idx != -1) ? findLastOccurrence(values, n, target) : -1;
            long qEnd = System.nanoTime();

            foundIndices[i] = idx;
            firstIndices[i] = first;
            lastIndices[i] = last;
            counts[i] = (idx != -1) ? (last - first + 1) : 0;
            queryUs[i] = (qEnd - qStart) / 1_000.0;
        }
        long searchAllEnd = System.nanoTime();
        long totalEnd = System.nanoTime();

        double readMs = (readEnd - readStart) / 1_000_000.0;
        double searchMs = (searchAllEnd - searchAllStart) / 1_000_000.0;
        double totalMs = (totalEnd - totalStart) / 1_000_000.0;

        System.out.println("=== Binary Search Results ===");
        System.out.println("Sorted File    : " + sortedInputPath);
        System.out.println("Search Column  : " + TARGET_COLUMN);
        System.out.println("Total Records  : " + n);
        System.out.println();

        for (int i = 0; i < m; i++) {
            if (foundIndices[i] != -1) {
                System.out.printf("Target: %-8d | FOUND     | Index: %-6d | Range: [%d..%d] | Matches: %-5d | Time: %.3f us | Sample: %s%n",
                        targets[i], foundIndices[i], firstIndices[i], lastIndices[i], counts[i], queryUs[i], rows[firstIndices[i]]);
            } else {
                System.out.printf("Target: %-8d | NOT FOUND | Matches: 0     | Time: %.3f us%n",
                        targets[i], queryUs[i]);
            }
        }

        System.out.println();
        System.out.printf("File Read Time                 : %.3f ms%n", readMs);
        System.out.printf("Binary Search Time (all %d)    : %.4f ms (%.2f us)%n",
                m, searchMs, (searchAllEnd - searchAllStart) / 1_000.0);
        System.out.printf("Total Time (incl. file read)   : %.3f ms (%.3f s)%n", totalMs, totalMs / 1000.0);
    }
}
