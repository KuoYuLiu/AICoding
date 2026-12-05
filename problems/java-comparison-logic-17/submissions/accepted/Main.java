import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] h = new int[7];
        int total = 0;
        boolean r1 = true, r2 = true, rest = false;
        for (int i = 0; i < 7; i++) {
            h[i] = sc.nextInt();
            total += h[i];
            if (h[i] < 0 || h[i] > 12) r1 = false;
            if (i > 0 && h[i] + h[i - 1] > 20) r2 = false;
            if (h[i] == 0) rest = true;
        }
        List<String> bad = new ArrayList<>();
        if (!r1) bad.add("1");
        if (!r2) bad.add("2");
        if (total > 48) bad.add("3");
        if (!rest) bad.add("4");
        System.out.println(bad.isEmpty() ? "ok" : String.join(" ", bad));
    }
}
