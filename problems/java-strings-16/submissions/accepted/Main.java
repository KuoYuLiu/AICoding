import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        int[] cnt = new int[26];
        for (char c : a.toCharArray()) cnt[c - 'a']++;
        for (char c : b.toCharArray()) cnt[c - 'a']--;
        boolean ok = true;
        for (int i = 0; i < 26; i++)
            if (cnt[i] != 0) ok = false;
        System.out.println(ok ? "yes" : "no");
    }
}
