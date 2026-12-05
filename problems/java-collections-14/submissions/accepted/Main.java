import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeMap<String, ArrayList<String>> groups = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            String w = sc.next();
            char[] k = w.toCharArray();
            Arrays.sort(k);
            groups.computeIfAbsent(new String(k), key -> new ArrayList<>()).add(w);
        }
        for (ArrayList<String> g : groups.values()) System.out.println(String.join(" ", g));
    }
}
