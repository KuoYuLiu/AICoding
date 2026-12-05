import java.util.*;

public class Main {
    static long cross(long ax, long ay, long bx, long by, long cx, long cy) {
        return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    }

    static boolean onSeg(long ax, long ay, long bx, long by, long px, long py) {
        return Math.min(ax, bx) <= px && px <= Math.max(ax, bx) && Math.min(ay, by) <= py && py <= Math.max(ay, by);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long[] v = new long[8];
            for (int k = 0; k < 8; k++) v[k] = sc.nextLong();
            long d1 = cross(v[4], v[5], v[6], v[7], v[0], v[1]), d2 = cross(v[4], v[5], v[6], v[7], v[2], v[3]);
            long d3 = cross(v[0], v[1], v[2], v[3], v[4], v[5]), d4 = cross(v[0], v[1], v[2], v[3], v[6], v[7]);
            boolean hit = ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
            hit = hit || (d1 == 0 && onSeg(v[4], v[5], v[6], v[7], v[0], v[1])) || (d2 == 0 && onSeg(v[4], v[5], v[6], v[7], v[2], v[3]))
                      || (d3 == 0 && onSeg(v[0], v[1], v[2], v[3], v[4], v[5])) || (d4 == 0 && onSeg(v[0], v[1], v[2], v[3], v[6], v[7]));
            System.out.println(hit ? "yes" : "no");
        }
    }
}
