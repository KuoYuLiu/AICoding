import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        TreeMap<String, Integer> votes = new TreeMap<>();
        for (int i = 0; i < n; i++) votes.merge(sc.next(), 1, Integer::sum);
        String winner = "";
        int most = 0;
        for (Map.Entry<String, Integer> e : votes.entrySet()) {
            System.out.println(e.getKey() + " " + e.getValue());
            if (e.getValue() > most) {
                most = e.getValue();
                winner = e.getKey();
            }
        }
        System.out.println("winner: " + winner);
    }
}
