import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int i = 0; i < n; i++) cnt.merge(sc.nextInt(), 1, Integer::sum);
        ArrayList<Integer> keys = new ArrayList<>(cnt.keySet());
        keys.sort((a, b) -> cnt.get(a).equals(cnt.get(b)) ? Integer.compare(a, b) : cnt.get(b) - cnt.get(a));
        for (int k : keys) System.out.println(k + " " + cnt.get(k));
    }
}
