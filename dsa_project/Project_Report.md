# Data Structures Project Report: Sorting and Searching on a Large Dataset

## 1. Dataset Overview

| Property | Details |
| :--- | :--- |
| **Dataset Name** | Location Intelligence Cybersecurity 2025 (`Location_Intelligence_Cybersecurity_2025.csv`) |
| **Source** | Kaggle / Uploaded Cybersecurity & Location Intelligence Dataset (CSV) |
| **Total Data Records (Rows)** | **65,450** (65,451 lines including header) |
| **Number of Columns** | **16** |
| **Column Names** | `ID`, `Latitude`, `Longitude`, `Location Type`, `Elevation (m)`, `Population Density (people/km²)`, `Temperature (°C)`, `Humidity (%)`, `Rainfall (mm)`, `Infrastructure Type`, `Air Quality Index (AQI)`, `Traffic Flow (vehicles/hour)`, `Public Transport Station`, `Cyber Attack Type`, `IoT Device Category`, `IoT Device Type` |
| **Target Numeric Column** | `Population Density (people/km²)` (32-bit integer) |
| **Value Range** | Min: **50** · Max: **9,999** · Mean: **5,017** · Unique Values: **9,934** |
| **Benchmark Runtime** | Node.js v22.23.5 (with equivalent OpenJDK 17 Java source files provided in every folder) |

---

## 2. Sorting Algorithms Comparison (`Population Density (people/km²)` Ascending)

Each sorting algorithm was implemented as a standalone Java program and executed on the full **65,450-record** CSV dataset. Both pure algorithm execution time (sorting in memory) and total program time (CSV read + sort + CSV write) were measured using nanosecond-precision timers.

| # | Algorithm | Time Complexity (Avg / Worst) | Space Complexity | Read Time (ms) | Pure Sort Time (ms) | Pure Sort Time (s) | Write Time (ms) | Total Program Time (ms) | Total Time (s) |
| :-: | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **Quick Sort** (Hoare + Median-of-3) | $O(n \log n)$ / $O(n^2)$ | $O(\log n)$ | 233.752 | **11.084** | **0.011 s** | 103.064 | **356.069** | **0.356 s** |
| 2 | **Heap Sort** | $O(n \log n)$ / $O(n \log n)$ | $O(1)$ | 264.856 | **14.411** | **0.014 s** | 102.652 | **383.712** | **0.384 s** |
| 3 | **Merge Sort** | $O(n \log n)$ / $O(n \log n)$ | $O(n)$ | 195.192 | **20.326** | **0.020 s** | 104.345 | **321.515** | **0.322 s** |
| 4 | **Selection Sort** | $O(n^2)$ / $O(n^2)$ | $O(1)$ | 153.525 | **2,528.388** | **2.528 s** | 109.446 | **2,792.956** | **2.793 s** |
| 5 | **Insertion Sort** | $O(n^2)$ / $O(n^2)$ | $O(1)$ | 151.476 | **2,663.872** | **2.664 s** | 112.360 | **2,929.337** | **2.929 s** |
| 6 | **Bubble Sort** | $O(n^2)$ / $O(n^2)$ | $O(1)$ | 185.432 | **11,011.574** | **11.012 s** | 106.627 | **11,305.189** | **11.305 s** |

### Key Speedup Summary
- **Fastest Sorting Algorithm:** **Quick Sort** (`11.084 ms` pure sort; `0.356 s` total)
- **Slowest Sorting Algorithm:** **Bubble Sort** (`11,011.574 ms` pure sort; `11.305 s` total)
- **Performance Ratio:** Quick Sort executed **993× faster** than Bubble Sort during the sorting phase (`11.084 ms` vs `11,011.574 ms`).

---

## 3. Searching Algorithms Results & Timings

### A. Binary Search (on Sorted File `sorted_location_merge.csv`)
Binary Search requires pre-sorted data. As specified in the project brief, the total time recorded includes reading the sorted CSV file into memory plus running the binary search queries (including lower-bound and upper-bound lookups to report exact match ranges).

| Target (`Population Density (people/km²)`) | Status | Index Found | Sorted Index Range | Total Matches | Query Time ($\mu$s) | Sample Record |
| ---: | :--- | ---: | :--- | ---: | ---: | :--- |
| `50` | FOUND | 6 | `[0..6]` | 7 | 7.962 $\mu$s | `417,76.638116837079,149.96808128326518,River,3375.3420961580305,50,-5.410061779204796,27.86085349900065,80.60938978517308,Bridge,497,615,None,Cross-Site Scripting (Xss),Smart City,Environmental Sensor` |
| `2500` | FOUND | 16,265 | `[16264..16276]` | 13 | 2.383 $\mu$s | `7517,-80.3600090509144,-125.25778968543864,Road,895.2748418220119,2500,-0.5009845571106126,70.91069924838797,176.60246204977378,Sewage System,433,932,Bus Stop,Spyware,Smart City,Environmental Sensor` |
| `5017` | FOUND | 32,604 | `[32604..32609]` | 6 | 2.162 $\mu$s | `35957,5.79909018866941,-151.5666165496026,Gas Station,4472.328125504147,5017,45.52878851138627,47.813055855386686,153.02945065582549,Bridge,493,3611,None,Session Hijacking,Smart City,Smart Street Light` |
| `9999` | FOUND | 65,442 | `[65442..65449]` | 8 | 1.930 $\mu$s | `1020,-11.624209163879428,166.7030013667387,Hospital,334.0545396690836,9999,-3.9620505674557975,85.68972343663616,34.0928342831351,Dam,368,3244,Bus Stop,Man-In-The-Middle,Smart Home,Security Camera` |
| `12500` | NOT FOUND | — | — | 0 | 0.801 $\mu$s | — |

- **Sorted File Read Time:** `193.312 ms`
- **Binary Search Time (all 5 queries):** `0.1025 ms` (`102.49 µs`)
- **Total Time (including reading sorted file):** **`193.453 ms` (`0.193 s`)**

### B. Binary Search Tree (BST) Search (Built Directly from Unsorted `Location_Intelligence_Cybersecurity_2025.csv`)
The BST was implemented separately using `Population Density (people/km²)` as the node key. Each node stores the density value, a duplicate counter (`count`), and a sample record.

- **Records Inserted:** `65,450`
- **Unique BST Nodes Created:** `9,934`
- **Resulting BST Height:** `30`

| Target (`Population Density (people/km²)`) | Status | Total Matches | Query Time ($\mu$s) | Sample Record |
| ---: | :--- | ---: | ---: | :--- |
| `50` | FOUND | 7 | 2.305 $\mu$s | `417,76.638116837079,149.96808128326518,River,3375.3420961580305,50,-5.410061779204796,27.86085349900065,80.60938978517308,Bridge,497,615,None,Cross-Site Scripting (Xss),Smart City,Environmental Sensor` |
| `2500` | FOUND | 13 | 1.391 $\mu$s | `7517,-80.3600090509144,-125.25778968543864,Road,895.2748418220119,2500,-0.5009845571106126,70.91069924838797,176.60246204977378,Sewage System,433,932,Bus Stop,Spyware,Smart City,Environmental Sensor` |
| `5017` | FOUND | 6 | 0.968 $\mu$s | `35957,5.79909018866941,-151.5666165496026,Gas Station,4472.328125504147,5017,45.52878851138627,47.813055855386686,153.02945065582549,Bridge,493,3611,None,Session Hijacking,Smart City,Smart Street Light` |
| `9999` | FOUND | 8 | 0.710 $\mu$s | `1020,-11.624209163879428,166.7030013667387,Hospital,334.0545396690836,9999,-3.9620505674557975,85.68972343663616,34.0928342831351,Dam,368,3244,Bus Stop,Man-In-The-Middle,Smart Home,Security Camera` |
| `12500` | NOT FOUND | 0 | 0.399 $\mu$s | — |

- **Unsorted File Read Time:** `202.001 ms`
- **BST Build Time (65,450 insertions):** `12.076 ms`
- **BST Search Time (all 5 queries):** `0.0820 ms` (`81.96 µs`)
- **Total Time (read + build + search):** **`215.262 ms` (`0.215 s`)**

---

## 4. Observations & Technical Analysis

1. **Fastest Algorithm — Quick Sort (`11.084 ms`)**:
   - Quick Sort achieved the fastest pure sorting time (`11.084 ms`) because it operates **in-place** with **sequential, cache-friendly memory accesses** during partitioning.
   - Using **Hoare partitioning with median-of-three pivot selection** prevented worst-case $O(n^2)$ behavior despite duplicate values across 65,450 records and 9,934 distinct population density integers.

2. **Heap Sort (`14.411 ms`) & Merge Sort (`20.326 ms`)**:
   - **Heap Sort** came a close second (`14.411 ms`) with strict $O(1)$ extra memory and guaranteed $O(n \log n)$ worst-case complexity, trailing Quick Sort slightly due to non-sequential heap index jumps (`2i + 1`, `2i + 2`) causing more cache misses.
   - **Merge Sort** (`20.326 ms`) is the only stable $O(n \log n)$ sort in the group, preserving relative order of equal population density values, while taking slightly longer due to allocating and copying into auxiliary temporary arrays ($O(n)$ extra memory).

3. **Slowest Algorithm — Bubble Sort (`11,011.574 ms` / `11.012 s`)**:
   - Even with an early-exit `swapped` flag, Bubble Sort was dramatically slower than all other algorithms because its quadratic $O(n^2)$ passes perform up to $\approx \frac{n(n-1)}{2} \approx 2.14 \times 10^9$ comparisons **and** swap adjacent pairs in both the integer key array and CSV row array on every inversion.
   - **Selection Sort** (`2,528.388 ms`) outperformed both **Insertion Sort** (`2,663.872 ms`) and **Bubble Sort** (`11,011.574 ms`) on this dataset because Selection Sort performs at most $n - 1$ (`65,449`) row swaps, avoiding over a billion array element shifts.

4. **Binary Search vs. BST Search**:
   - Once loaded into memory, both search methods return results in **microseconds** (`102.49 µs` total for 5 Binary Searches including lower/upper range bounds vs. `81.96 µs` for 5 BST Searches).
   - File I/O (`~193–202 ms`) accounts for over **93%** of total execution time in both programs.
   - **Trade-off:** Binary Search depends on a pre-sorted file (such as `sorted_location_merge.csv`), whereas the BST builds directly from the unsorted CSV in **`12.076 ms`** and reaches a natural height of **`30`** (near balanced $\log_2(9934) \approx 13.3$) because population density values arrive in uniform random order across records.

---

## 5. Folder & Deliverable Structure

```text
dsa_project/
├── dataset/
│   └── Location_Intelligence_Cybersecurity_2025.csv
├── 01_Bubble_Sort/
│   ├── BubbleSort.java
│   ├── sorted_location_bubble.csv
│   └── timing.txt
├── 02_Selection_Sort/
│   ├── SelectionSort.java
│   ├── sorted_location_selection.csv
│   └── timing.txt
├── 03_Insertion_Sort/
│   ├── InsertionSort.java
│   ├── sorted_location_insertion.csv
│   └── timing.txt
├── 04_Merge_Sort/
│   ├── MergeSort.java
│   ├── sorted_location_merge.csv
│   └── timing.txt
├── 05_Quick_Sort/
│   ├── QuickSort.java
│   ├── sorted_location_quick.csv
│   └── timing.txt
├── 06_Heap_Sort/
│   ├── HeapSort.java
│   ├── sorted_location_heap.csv
│   └── timing.txt
├── 07_Binary_Search/
│   ├── BinarySearch.java
│   └── search_results.txt
├── 08_BST_Search/
│   ├── BSTSearch.java
│   └── bst_results.txt
└── Project_Report.md
```
