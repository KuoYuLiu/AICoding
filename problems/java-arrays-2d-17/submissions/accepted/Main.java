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
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        int per = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                if (g[i][j] == 0) continue;
                for (int d = 0; d < 4; d++) {
                    int x = i + dr[d], y = j + dc[d];
                    if (x < 0 || x >= r || y < 0 || y >= c || g[x][y] == 0) per++;
                }
            }
        System.out.println(per);
    }
}
