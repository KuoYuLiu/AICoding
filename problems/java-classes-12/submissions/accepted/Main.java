import java.util.*;

public class Main {
    static class Player implements Comparable<Player> {
        String name;
        int score;

        Player(String name, int score) {
            this.name = name;
            this.score = score;
        }

        public int compareTo(Player o) {
            if (score != o.score) return Integer.compare(o.score, score);
            return name.compareTo(o.name);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        ArrayList<Player> ps = new ArrayList<>();
        for (int i = 0; i < n; i++) ps.add(new Player(sc.next(), sc.nextInt()));
        Collections.sort(ps);
        for (int i = 0; i < n; i++) System.out.println((i + 1) + ". " + ps.get(i).name + " " + ps.get(i).score);
    }
}
