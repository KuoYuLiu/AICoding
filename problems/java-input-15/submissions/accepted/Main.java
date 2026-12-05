import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] pairs = sc.nextLine().trim().split(";");
        for (String pair : pairs) {
            int eq = pair.indexOf('=');
            String key = pair.substring(0, eq), value = pair.substring(eq + 1);
            System.out.println(key + " -> " + (value.isEmpty() ? "(empty)" : value));
        }
        System.out.println(pairs.length);
    }
}
