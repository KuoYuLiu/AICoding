import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        String text = sc.nextLine();
        PrintWriter out = new PrintWriter(new FileWriter("note.txt"));
        out.println(text);
        out.close();
        BufferedReader in = new BufferedReader(new FileReader("note.txt"));
        System.out.println(in.readLine());
        in.close();
    }
}
