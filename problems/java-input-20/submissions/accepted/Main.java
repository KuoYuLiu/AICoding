import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Long> sums = new ArrayList<>();
        long cur = 0;
        boolean inBlock = false;
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) {
                if (inBlock) sums.add(cur);
                cur = 0;
                inBlock = false;
            } else {
                cur += Long.parseLong(line);
                inBlock = true;
            }
        }
        if (inBlock) sums.add(cur);
        int best = 0;
        for (int i = 0; i < sums.size(); i++) {
            System.out.println(sums.get(i));
            if (sums.get(i) > sums.get(best)) best = i;
        }
        System.out.println(best + 1);
    }
}
