import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int[] last = new int[26];
        Arrays.fill(last, -1);
        int start = 0, best = 0, bestStart = 0;
        for (int i = 0; i < s.length(); i++) {
            int c = s.charAt(i) - 'a';
            if (last[c] >= start) start = last[c] + 1;
            last[c] = i;
            if (i - start + 1 > best) {
                best = i - start + 1;
                bestStart = start;
            }
        }
        System.out.println(best);
        System.out.println(s.substring(bestStart, bestStart + best));
    }
}
