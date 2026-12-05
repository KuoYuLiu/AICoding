import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] cnt = new int[14];
        for (int i = 0; i < 5; i++) cnt[sc.nextInt()]++;
        int fours = 0, threes = 0, pairs = 0;
        for (int v = 1; v <= 13; v++) {
            if (cnt[v] == 4) fours++;
            if (cnt[v] == 3) threes++;
            if (cnt[v] == 2) pairs++;
        }
        boolean straight = false;
        for (int s = 1; s + 4 <= 13; s++)
            if (cnt[s] > 0 && cnt[s + 1] > 0 && cnt[s + 2] > 0 && cnt[s + 3] > 0 && cnt[s + 4] > 0) straight = true;
        String r = fours > 0 ? "four" : (threes > 0 && pairs > 0) ? "full house" : straight ? "straight" : threes > 0 ? "three" : pairs == 2 ? "two pairs" : pairs == 1 ? "pair" : "none";
        System.out.println(r);
    }
}
