import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        String[] name = new String[n];
        int[] score = new int[n];
        for (int i = 0; i < n; i++) {
            name[i] = sc.next();
            score[i] = sc.nextInt();
        }
        for (int i = 1; i < n; i++) {
            String nm = name[i];
            int s = score[i], j = i - 1;
            while (j >= 0 && score[j] < s) {
                name[j + 1] = name[j];
                score[j + 1] = score[j];
                j--;
            }
            name[j + 1] = nm;
            score[j + 1] = s;
        }
        for (int i = 0; i < n; i++) System.out.println(name[i] + " " + score[i]);
    }
}
