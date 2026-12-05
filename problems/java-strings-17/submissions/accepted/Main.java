import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String t = sc.next(), p = sc.next();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i + p.length() <= t.length(); i++) {
            boolean ok = true;
            for (int j = 0; j < p.length(); j++)
                if (t.charAt(i + j) != p.charAt(j)) {
                    ok = false;
                    break;
                }
            if (ok) out.append(out.length() > 0 ? " " : "").append(i + 1);
        }
        System.out.println(out.length() == 0 ? "none" : out.toString());
    }
}
