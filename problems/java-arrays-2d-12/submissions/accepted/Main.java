import java.util.*;

public class Main {
    static int[][] readGrid(Scanner sc, int r, int c) {
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        return g;
    }

    static String join(int[] row) {
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] g = readGrid(sc, r, c);
        boolean found = false;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                boolean ok = true;
                for (int k = 0; k < c; k++)
                    if (g[i][k] > g[i][j]) ok = false;
                for (int k = 0; k < r; k++)
                    if (g[k][j] < g[i][j]) ok = false;
                if (ok) {
                    System.out.println((i + 1) + " " + (j + 1) + " " + g[i][j]);
                    found = true;
                }
            }
        if (!found) System.out.println("none");
    }
}
