import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        TreeMap<String, Integer> cnt = new TreeMap<>();
        for (String w : sc.nextLine().trim().split("\\s+")) cnt.put(w, cnt.getOrDefault(w, 0) + 1);
        for (Map.Entry<String, Integer> e : cnt.entrySet()) System.out.println(e.getKey() + " " + e.getValue());
    }
}
