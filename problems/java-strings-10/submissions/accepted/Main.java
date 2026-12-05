import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = Integer.parseInt(sc.nextLine().trim());
        char[] s = sc.nextLine().toCharArray();
        for (int i = 0; i < s.length; i++) {
            if (s[i] >= 'a' && s[i] <= 'z') s[i] = (char) ('a' + (s[i] - 'a' + k) % 26);
            else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = (char) ('A' + (s[i] - 'A' + k) % 26);
        }
        System.out.println(new String(s));
    }
}
