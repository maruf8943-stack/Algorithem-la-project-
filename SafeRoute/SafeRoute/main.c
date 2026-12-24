#include <stdio.h>
#include <limits.h>
#include <stdbool.h>

#define V 8
#define E 12

struct Edge { int u, v, km; };

char *name[V] = {"Chashara","Fatullah","Signboard","Siddhirganj",
                 "Kanchpur","Bandar","Sonargaon","Rupganj"};
int risk[V] = {3,6,4,7,8,2,1,3};   /* 0-10, DEMO values only */
struct Edge road[E] = {{0,1,4},{0,2,6},{0,3,5},{0,5,3},{1,2,5},{2,3,4},
    {2,4,7},{3,4,4},{5,6,11},{4,6,8},{4,7,14},{6,7,16}};

/* Dijkstra: */
void route(int s, int d, int penalty, bool avoid[])
{
    int cost[V], parent[V], path[V], n = 0, km = 0;
    bool done[V];
    for (int i = 0; i < V; i++) {
        cost[i] = INT_MAX; parent[i] = -1; done[i] = false;
    }
    cost[s] = 0;
    for (int c = 0; c < V; c++) {
        int u = -1;
        for (int i = 0; i < V; i++)
            if (!done[i] && cost[i] != INT_MAX && (u == -1 || cost[i] < cost[u]))
                u = i;
        if (u == -1) break;
        done[u] = true;
        for (int i = 0; i < E; i++) {
            int v = road[i].u == u ? road[i].v : road[i].v == u ? road[i].u : -1;
            if (v == -1 || done[v] || avoid[v]) continue;
            int nc = cost[u] + road[i].km + penalty * risk[v];
            if (nc < cost[v]) { cost[v] = nc; parent[v] = u; }
        }
    }
    if (cost[d] == INT_MAX) { printf("No route. Avoid fewer areas.\n"); return; }

    for (int x = d; x != -1; x = parent[x]) path[n++] = x;   /* backtrack */
    for (int i = n - 1; i >= 0; i--)
        printf("%s%s", name[path[i]], i ? " -> " : "\n");
    for (int i = n - 1; i > 0; i--)
        for (int j = 0; j < E; j++)
            if ((road[j].u == path[i] && road[j].v == path[i-1]) ||
                (road[j].v == path[i] && road[j].u == path[i-1]))
                km += road[j].km;
    printf("Distance = %d km\n", km);
}

/* Quick Sort:  */
void quickSort(int a[], int low, int high)
{
    if (low >= high) return;
    int pivot = risk[a[high]], i = low, t;
    for (int j = low; j < high; j++)
        if (risk[a[j]] > pivot) { t = a[i]; a[i] = a[j]; a[j] = t; i++; }
    t = a[i]; a[i] = a[high]; a[high] = t;
    quickSort(a, low, i - 1);
    quickSort(a, i + 1, high);
}

int find(int p[], int x) { return p[x] == x ? x : (p[x] = find(p, p[x])); }

/* Kruskal:  */
void kruskal(void)
{
    struct Edge e[E], t;
    int p[V], total = 0;
    for (int i = 0; i < E; i++) e[i] = road[i];
    for (int i = 0; i < V; i++) p[i] = i;
    for (int i = 0; i < E - 1; i++)
        for (int j = 0; j < E - i - 1; j++)
            if (e[j].km > e[j+1].km) { t = e[j]; e[j] = e[j+1]; e[j+1] = t; }
    printf("\nMinimum road network (Kruskal):\n");
    for (int i = 0; i < E; i++) {
        int a = find(p, e[i].u), b = find(p, e[i].v);
        if (a != b) {
            p[a] = b; total += e[i].km;
            printf("%s - %s  %d km\n", name[e[i].u], name[e[i].v], e[i].km);
        }
    }
    printf("Total = %d km\n", total);
}

int main()
{
    int s, d, k, x;
    bool avoid[V] = {false};
    for (int i = 0; i < V; i++)
        printf("%d. %-12s risk %d\n", i, name[i], risk[i]);

    int order[V];
    for (int i = 0; i < V; i++) order[i] = i;
    quickSort(order, 0, V - 1);
    printf("\nRisk ranking (Quick Sort):\n");
    for (int i = 0; i < V; i++)
        printf("%s (%d)\n", name[order[i]], risk[order[i]]);
    kruskal();

    printf("\nEnter start and destination: ");
    if (scanf("%d%d", &s, &d) != 2 || s < 0 || s >= V || d < 0 || d >= V) {
        printf("Invalid area\n"); return 1;
    }
    printf("How many areas to avoid: ");
    if (scanf("%d", &k) != 1) return 1;
    for (int i = 0; i < k; i++) {
        printf("Area number: ");
        if (scanf("%d", &x) != 1) return 1;
        if (x >= 0 && x < V && x != s && x != d) avoid[x] = true;
    }
    printf("\nShortest road:\n"); route(s, d, 0, avoid);
    printf("\nSafer road:\n");    route(s, d, 2, avoid);
    return 0;
}
