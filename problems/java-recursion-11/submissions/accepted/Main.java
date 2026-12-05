import java.util.*;

public class Main {
    static int moves = 0;
    static StringBuilder out = new StringBuilder();

    static void hanoi(int n, char from, char via, char to) {
        if (n == 0) return;
        hanoi(n - 1, from, to, via);
        out.append(n).append(": ").append(from).append(" -> ").append(to).append("\n");
        moves++;
        hanoi(n - 1, via, from, to);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        hanoi(sc.nextInt(), 'A', 'B', 'C');
        System.out.print(out);
        System.out.println(moves);
    }
}
