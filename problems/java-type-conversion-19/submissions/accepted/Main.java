import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong();
        StringBuilder out = new StringBuilder(String.valueOf(a / b));
        long r = a % b;
        if (r != 0) {
            out.append('.');
            Map<Long, Integer> seen = new HashMap<>();
            while (r != 0 && !seen.containsKey(r)) {
                seen.put(r, out.length());
                r *= 10;
                out.append(r / b);
                r %= b;
            }
            if (r != 0) out.insert((int) seen.get(r), "(").append(')');
        }
        System.out.println(out);
    }
}
