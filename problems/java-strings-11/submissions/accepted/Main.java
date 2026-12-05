import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().toLowerCase();
        int[] cnt = new int[26];
        for (char c : s.toCharArray())
            if (c >= 'a' && c <= 'z') cnt[c - 'a']++;
        for (int i = 0; i < 26; i++)
            if (cnt[i] > 0) System.out.println((char) ('a' + i) + " " + cnt[i]);
    }
}
