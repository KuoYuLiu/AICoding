#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    string text;
    getline(cin, text);
    ofstream out("note.txt");
    out << text << "\n";
    out.close();
    ifstream in("note.txt");
    string line;
    getline(in, line);
    cout << line << "\n";
    return 0;
}
