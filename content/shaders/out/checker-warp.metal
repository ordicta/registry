#include <metal_stdlib>
#include <metal_math>
#include <metal_texture>
using namespace metal;
float4 shade_0(float2 fragCoord_0, float2 res_0, float time_0)
{
    float2 uv_0 = (float2(2.0f)  * fragCoord_0 - res_0) / float2(res_0.y) ;
    float2 _S1 = float2(0.60000002384185791f) ;
    float2 d_0 = uv_0 - _S1 * float2(sin(time_0 * 0.69999998807907104f), cos(time_0 * 0.5f));
    float _S2 = exp(- dot(d_0, d_0) * 6.0f);
    float2 g_0 = (uv_0 + d_0 * _S1 * float2(_S2) ) * float2(6.0f) ;
    float s_0 = sin(g_0.x * 3.1415927410125732f) * sin(g_0.y * 3.1415927410125732f);
    float w_0 = (fwidth((s_0)));
    return float4(mix(float3(0.10000000149011612f, 0.10000000149011612f, 0.15000000596046448f), float3(0.94999998807907104f, 0.89999997615814209f, 0.80000001192092896f), float3(smoothstep(- w_0, w_0, s_0)) ) * float3((1.0f - 0.30000001192092896f * _S2)) , 1.0f);
}

struct pixelOutput_0
{
    float4 output_0 [[color(0)]];
};

struct Uniforms_0
{
    float2 resolution_0;
    float time_1;
    float flipY_0;
};

struct KernelContext_0
{
    Uniforms_0 constant* u_0;
};

[[fragment]] pixelOutput_0 fragMain(float4 pos_0 [[position]], Uniforms_0 constant* u_1 [[buffer(0)]])
{
    thread KernelContext_0 kernelContext_0;
    (&kernelContext_0)->u_0 = u_1;
    float _S3 = pos_0.x;
    float _S4;
    if((u_1->flipY_0) > 0.5f)
    {
        _S4 = (&kernelContext_0)->u_0->resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    pixelOutput_0 _S5 = { shade_0(float2(_S3, _S4), (&kernelContext_0)->u_0->resolution_0, (&kernelContext_0)->u_0->time_1) };
    return _S5;
}

