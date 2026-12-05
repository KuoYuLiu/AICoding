import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char c = sc.next().charAt(0);
        if (c >= 'a' && c <= 'z') c = (char) (c - 'a' + 'A');
        else if (c >= 'A' && c <= 'Z') c = (char) (c - 'A' + 'a');
        System.out.println(c);
    }
}
