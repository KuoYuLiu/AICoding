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
        int[][] g = new int[r][c];
        int[] dr = {0, 1, 0, -1}, dc = {1, 0, -1, 0};
        int x = 0, y = 0, d = 0;
        for (int v = 1; v <= r * c; v++) {
            g[x][y] = v;
            int nx = x + dr[d], ny = y + dc[d];
            if (nx < 0 || nx >= r || ny < 0 || ny >= c || g[nx][ny] != 0) {
                d = (d + 1) % 4;
                nx = x + dr[d];
                ny = y + dc[d];
            }
            x = nx;
            y = ny;
        }
        for (int[] row : g) System.out.println(join(row));
    }
}
