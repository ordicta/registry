struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash22_0( p_0 : vec2<f32>) -> vec2<f32>
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

fn hash21_0( p_1 : vec2<f32>) -> f32
{
    var _S2 : f32 = p_1.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S2, p_1.y, _S2) * vec3<f32>(0.1031000018119812f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.x + q_3.y) * q_3.z);
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var p_2 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const _S3 : vec3<f32> = vec3<f32>(0.05000000074505806f, 0.059999998658895493f, 0.090000003576278687f);
    const cam_0 : vec2<f32> = vec2<f32>(0.0f, -0.85000002384185791f);
    var ang_0 : f32 = 1.5707999467849731f + 0.5f * sin(time_1 * 0.30000001192092896f);
    var _S4 : f32 = cos(ang_0);
    var _S5 : f32 = sin(ang_0);
    var fwd_0 : vec2<f32> = vec2<f32>(_S4, _S5);
    var side_0 : vec2<f32> = vec2<f32>(- _S5, _S4);
    var rel_0 : vec2<f32> = p_2 - cam_0;
    var along_0 : f32 = dot(rel_0, fwd_0);
    var across_0 : f32 = dot(rel_0, side_0);
    var _S6 : bool = (along_0 > 0.10000000149011612f);
    var inside_0 : bool;
    if(_S6)
    {
        inside_0 = (along_0 < 1.8999999761581421f);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = ((abs(across_0)) < (along_0 * tan(0.5f)));
    }
    else
    {
        inside_0 = false;
    }
    var col_0 : vec3<f32>;
    if(inside_0)
    {
        col_0 = vec3<f32>(0.090000003576278687f, 0.11999999731779099f, 0.15999999642372131f);
    }
    else
    {
        col_0 = _S3;
    }
    var _S7 : vec2<f32> = vec2<f32>(0.5f);
    var g_0 : vec2<f32> = abs(fract(p_2 * vec2<f32>(6.0f)) - _S7);
    var col_1 : vec3<f32> = col_0 + vec3<f32>((0.02500000037252903f * smoothstep(0.039999999105930328f, 0.0f, min(g_0.x, g_0.y))));
    var _S8 : f32 = tan(0.5f);
    var _S9 : f32 = along_0 * _S8;
    var _S10 : f32 = cos(0.5f);
    var dl_0 : f32 = abs(across_0 + _S9) * _S10;
    var dr_0 : f32 = abs(across_0 - _S9) * _S10;
    var _S11 : bool = (along_0 > 0.0f);
    if(_S11)
    {
        if((dl_0 < 0.0060000000521540642f))
        {
            inside_0 = true;
        }
        else
        {
            inside_0 = (dr_0 < 0.0060000000521540642f);
        }
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3<f32>(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    else
    {
        col_0 = col_1;
    }
    if(_S6)
    {
        inside_0 = ((abs(along_0 - 0.10000000149011612f)) < 0.0060000000521540642f);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = ((abs(across_0)) < (0.10000000149011612f * _S8));
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3<f32>(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    if(_S11)
    {
        inside_0 = ((abs(along_0 - 1.8999999761581421f)) < 0.0060000000521540642f);
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        inside_0 = ((abs(across_0)) < (1.8999999761581421f * _S8));
    }
    else
    {
        inside_0 = false;
    }
    if(inside_0)
    {
        col_0 = vec3<f32>(0.89999997615814209f, 0.89999997615814209f, 0.94999998807907104f);
    }
    var _S12 : vec2<f32> = vec2<f32>(7.0f);
    var cell_0 : vec2<f32> = floor(p_2 * _S12);
    var oc_0 : vec2<f32> = (cell_0 + _S7 + (hash22_0(cell_0) - _S7) * _S7) / _S12;
    var radius_0 : f32 = 0.035000000149011612f + 0.019999999552965164f * hash21_0(cell_0 + vec2<f32>(3.0f));
    var orel_0 : vec2<f32> = oc_0 - cam_0;
    var oa_0 : f32 = dot(orel_0, fwd_0);
    var ox_0 : f32 = dot(orel_0, side_0);
    var _S13 : f32 = oa_0 * _S8;
    var _S14 : f32 = max(max(- (ox_0 + _S13) * _S10, (ox_0 - _S13) * _S10), max(0.10000000149011612f - oa_0, oa_0 - 1.8999999761581421f));
    var oc3_0 : vec3<f32>;
    if((_S14 < (- radius_0)))
    {
        oc3_0 = vec3<f32>(0.30000001192092896f, 0.89999997615814209f, 0.40000000596046448f);
    }
    else
    {
        if((_S14 < radius_0))
        {
            oc3_0 = vec3<f32>(0.94999998807907104f, 0.80000001192092896f, 0.25f);
        }
        else
        {
            oc3_0 = vec3<f32>(0.2800000011920929f, 0.2800000011920929f, 0.31999999284744263f);
        }
    }
    var dist_0 : f32 = length(p_2 - oc_0);
    if(((length(orel_0)) > 0.079999998211860657f))
    {
        col_0 = mix(col_0, oc3_0, vec3<f32>(smoothstep(radius_0, radius_0 - 0.0060000000521540642f, dist_0)));
    }
    if(((length(rel_0)) < 0.045000001788139343f))
    {
        col_0 = vec3<f32>(0.94999998807907104f, 0.40000000596046448f, 0.30000001192092896f);
    }
    return vec4<f32>(col_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S15 : f32 = pos_0.x;
    var _S16 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S16 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S16 = pos_0.y;
    }
    var _S17 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S15, _S16), u_0.resolution_0, u_0.time_0) );
    return _S17;
}

