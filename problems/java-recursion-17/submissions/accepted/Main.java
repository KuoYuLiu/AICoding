import java.util.*;

public class Main {
    static int n, solutions = 0;
    static int[] col, first;

    static boolean safe(int row, int c) {
        for (int r = 0; r < row; r++)
            if (col[r] == c || Math.abs(col[r] - c) == row - r) return false;
        return true;
    }

    static void place(int row) {
        if (row == n) {
            if (solutions == 0) first = col.clone();
            solutions++;
            return;
        }
        for (int c = 0; c < n; c++)
            if (safe(row, c)) {
                col[row] = c;
                place(row + 1);
            }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        col = new int[n];
        place(0);
        System.out.println(solutions);
        if (solutions == 0) System.out.println("none");
        else {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < n; i++) sb.append(first[i] + 1).append(i + 1 < n ? " " : "");
            System.out.println(sb);
        }
    }
}
