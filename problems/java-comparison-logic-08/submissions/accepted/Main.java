import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        boolean ok = s.length() == 10 && s.charAt(0) >= 'A' && s.charAt(0) <= 'Z' && (s.charAt(1) == '1' || s.charAt(1) == '2');
        for (int i = 2; ok && i < 10; i++)
            if (!Character.isDigit(s.charAt(i))) ok = false;
        System.out.println(ok ? "valid" : "invalid");
    }
}
