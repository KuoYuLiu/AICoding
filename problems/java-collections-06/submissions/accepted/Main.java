import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeMap<String, Integer> best = new TreeMap<>();
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int score = sc.nextInt();
            if (!best.containsKey(name) || score > best.get(name)) best.put(name, score);
        }
        for (String name : best.keySet()) System.out.println(name + " " + best.get(name));
    }
}
