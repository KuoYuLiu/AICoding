import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String[] parts = sc.next().split("\\.", -1);
            long v = 0;
            boolean ok = parts.length == 4;
            for (String part : parts) {
                if (!ok) break;
                if (part.isEmpty() || part.length() > 3 || !part.chars().allMatch(Character::isDigit)) ok = false;
                else if (Integer.parseInt(part) > 255) ok = false;
                else v = v * 256 + Integer.parseInt(part);
            }
            System.out.println(ok ? String.valueOf(v) : "invalid");
        }
    }
}
